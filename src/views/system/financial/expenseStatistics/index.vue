<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="统计类型" prop="queryType" label-width="70px" >
        <el-select style="width: 200px"
                   v-model="queryParams.queryType"
                   placeholder="请选择统计类型"
        >
          <el-option
            v-for="item in this.queryType"
            :key="item.name"
            :label="item.name"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="统计时段" >
        <el-date-picker
          v-model="dateRange"
          style="width: 240px"
          value-format="yyyy-MM-dd"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>
<!--      <el-form-item label="科目名称" prop="subjectId">-->
<!--        <el-input-->
<!--          v-model="queryParams.subjectName"-->
<!--          placeholder="请输入科目名称"-->
<!--          clearable-->
<!--          @keyup.enter.native="handleQuery"-->
<!--        />-->
<!--      </el-form-item>-->
<!--      <el-form-item label="项目名称" prop="projectId">-->
<!--        <el-input-->
<!--          v-model="queryParams.projectName"-->
<!--          placeholder="请输入项目名称"-->
<!--          clearable-->
<!--          @keyup.enter.native="handleQuery"-->
<!--        />-->
<!--      </el-form-item>-->
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">统计</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>


    <el-table v-loading="loading" :data="expenseList" :key="tableKey" @selection-change="handleSelectionChange">
<!--      <el-table-column type="selection" width="55" align="center" />-->
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="月份" align="center" prop="expenseMonth" />
      <el-table-column label="项目"    v-if="ISprojectName" align="center" prop="projectName" />
      <el-table-column label="部门"    v-if="ISdeptName" align="center" prop="deptName" />
      <el-table-column label="一级科目" v-if="ISsubjectName1" align="center" prop="subjectName1" />
      <el-table-column label="二级科目" v-if="ISsubjectName2" align="center" prop="subjectName2" />
      <el-table-column label="三级科目" v-if="ISsubjectName3" align="center" prop="subjectName3" />
      <el-table-column label="报销金额"  align="center" prop="expenseMoney"/>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />
  </div>

</template>

<script>
import { listExpense1,listExpense2,listExpense3,listExpense4,listExpense5,getExpense, delExpense, addExpense, updateExpense,listExpense6} from "@/api/system/financial/expense";
import { listDept } from '@/api/system/dept'
import { listUser } from '@/api/system/user'
import { listFinancialProject } from '@/api/system/financial/project'
import { listSubject3 } from '@/api/system/financial/subject'
import { listCustomer, listCustomer2 } from '@/api/system/customer'
export default {
  name: "ExpenseStatistics",
  dicts: ['finance_query_type'],
  data() {
    return {
      //表格刷新key
      queryType:[{name:"按项目",value:4 },{name:"按部门",value:5 },{name:"按一级科目",value:1 },{name:"按二级科目",value:2 },{name:"按三级科目",value:6 }],
      tableKey: 0,
      ISprojectName:true,
      ISdeptName:true,
      ISsubjectName1:true,
      ISsubjectName2:true,
      ISsubjectName3:true,
      chartPie: '',
      typeName: [],
      typeNum: [],
      currentDataId:null,
      dateRange: [],
      //客户CODE List
      customerCodeList:[],
      //公司人员数组
      expenseUserIdList: [],
      // 部门表格树数据
      deptList: [],
      //科目表格树数据
      subjectIdList:[],
      //项目表格树数据
      projectIdList:[],
      addFlag:false,
      updateFlag: false,
      deleteFlag:false,
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 财务费用数据表格数据
      expenseList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        subjectId: null,
        projectId: null,
        subjectName: null,
        projectName: null,
        // 开始与结束日期的值
        dateRange: [],
        queryType:6,
      },
      queryParamsStatus:{
        status:'0',
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
      }
    };
  },
  created() {
    this.getList();

  },
  mounted () {
    // this.drawPieChart();
    // this.initData();
  },
  methods: {
    /** 查询财务费用数据列表 */
    getList() {
      this.loading = true;
      if (this.queryParams.queryType==6){
         this.ISprojectName=true,
         this.ISdeptName=true,
         this.ISsubjectName1=true,
         this.ISsubjectName2=true,
         this.ISsubjectName3=true,
        listExpense6(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
          this.expenseList = response.rows;
          if (this.expenseList!=null){
            for (let i = 0; i < this.expenseList.length; i++) {
              let tempVal = parseFloat(this.expenseList[i].expenseMoney).toFixed(5);
              this.expenseList[i].expenseMoney =  tempVal.substring(0, tempVal.length - 1);
            }
          }
          this.total = response.total;
          this.loading = false;
          this.tableKey = Math.random();
        });
      }
      else if (this.queryParams.queryType==1){
         this.ISprojectName=true,
         this.ISdeptName=true,
         this.ISsubjectName1=true,
         this.ISsubjectName2=false,
         this.ISsubjectName3=false,
        listExpense1(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
          this.expenseList = response.rows;
          if (this.expenseList!=null){
            for (let i = 0; i < this.expenseList.length; i++) {
              let tempVal = parseFloat(this.expenseList[i].expenseMoney).toFixed(5);
              this.expenseList[i].expenseMoney =  tempVal.substring(0, tempVal.length - 1);
            }
          }
          this.total = response.total;
          this.loading = false;
          this.tableKey = Math.random();
        });
      }
     else if (this.queryParams.queryType==2){
        this.ISprojectName=true,
          this.ISdeptName=true,
          this.ISsubjectName1=true,
          this.ISsubjectName2=true,
          this.ISsubjectName3=false,
        listExpense2(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
          this.expenseList = response.rows;
          if (this.expenseList!=null){
            for (let i = 0; i < this.expenseList.length; i++) {
              let tempVal = parseFloat(this.expenseList[i].expenseMoney).toFixed(5);
              this.expenseList[i].expenseMoney =  tempVal.substring(0, tempVal.length - 1);
            }
          }
          this.total = response.total;
          this.loading = false;
          this.tableKey = Math.random();
        });
      }
     else if (this.queryParams.queryType==4){
        this.ISprojectName=true,
          this.ISdeptName=false,
          this.ISsubjectName1=false,
          this.ISsubjectName2=false,
          this.ISsubjectName3=false,
        listExpense4(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
          this.expenseList = response.rows;
          if (this.expenseList!=null){
            for (let i = 0; i < this.expenseList.length; i++) {
              let tempVal = parseFloat(this.expenseList[i].expenseMoney).toFixed(5);
              this.expenseList[i].expenseMoney =  tempVal.substring(0, tempVal.length - 1);
            }
          }
          this.total = response.total;
          this.loading = false;
          this.tableKey = Math.random();
        });
      }
     else if (this.queryParams.queryType==5){
        this.ISprojectName=false,
          this.ISdeptName=true,
          this.ISsubjectName1=false,
          this.ISsubjectName2=false,
          this.ISsubjectName3=false,
        listExpense5(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
          this.expenseList = response.rows;
          if (this.expenseList!=null){
            for (let i = 0; i < this.expenseList.length; i++) {
              let tempVal = parseFloat(this.expenseList[i].expenseMoney).toFixed(5);
              this.expenseList[i].expenseMoney =  tempVal.substring(0, tempVal.length - 1);
            }
          }
          this.total = response.total;
          this.loading = false;
          this.tableKey = Math.random();
        });
      }
     else {
        this.ISprojectName=false,
          this.ISdeptName=true,
          this.ISsubjectName1=true,
          this.ISsubjectName2=true,
          this.ISsubjectName3=true,
        listExpense3(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
          this.expenseList = response.rows;
          if (this.expenseList!=null){
            for (let i = 0; i < this.expenseList.length; i++) {
              let tempVal = parseFloat(this.expenseList[i].expenseMoney).toFixed(5);
              this.expenseList[i].expenseMoney =  tempVal.substring(0, tempVal.length - 1);
            }
          }
          this.total = response.total;
          this.loading = false;
          this.tableKey = Math.random();
        });
      }
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        expenseUserId: null,
        deptId: null,
        subjectId: null,
        projectId: null,
        customerCode: null,
        fillTime: null,
        auditTime: null,
        expenseTime: null,
        expenseAbstract: null,
        expenseMoney: null,
        payType: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.dateRange = [];
      this.queryParams.projectName = null;
      this.queryParams.subjectName = null;
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.addFlag=true;
      this.updateFlag=false;
      this.deleteFlag=false;
      this.open = true;
      this.title = "添加财务费用数据";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      this.addFlag=false;
      this.updateFlag=true;
      this.deleteFlag=true;
      const id = row.id || this.ids
      this.currentDataId = id;
      getExpense(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改财务费用数据";
      });

    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {

            //所属部门处理
            if (this.form.deptId!=null){
              let ttt = this.form.deptId+'';
              this.form.deptId = ttt;
            }
            let index1= null;
            for(var i=this.form.deptId.length;i>0;i--){
              if(this.form.deptId[i] ==','){
                index1=i+1;
                break;
              }
            }
            this.form.deptId = this.form.deptId.slice(index1,this.form.deptId.length);
            //所属科目处理
            if (this.form.subjectId!=null){
              let ttt1 = this.form.subjectId+'';
              this.form.subjectId = ttt1;
            }
            let index2= null;
            for(var i=this.form.subjectId.length;i>0;i--){
              if(this.form.subjectId[i] ==','){
                index2=i+1;
                break;
              }
            }
            this.form.subjectId = this.form.subjectId.slice(index2,this.form.subjectId.length);
            updateExpense(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {

            //所属部门处理
            if (this.form.deptId!=null){
              let ttt = this.form.deptId+'';
              this.form.deptId = ttt;
            }
            let index1= null;
            for(var i=this.form.deptId.length;i>0;i--){
              if(this.form.deptId[i] ==','){
                index1=i+1;
                break;
              }
            }
            this.form.deptId = this.form.deptId.slice(index1,this.form.deptId.length);
            console.log('部门id='+this.form.deptId);

            //所属科目处理
            if (this.form.subjectId!=null){
              let ttt1 = this.form.subjectId+'';
              this.form.subjectId = ttt1;
            }
            let index2= null;
            for(var i=this.form.subjectId.length;i>0;i--){
              if(this.form.subjectId[i] ==','){
                index2=i+1;
                break;
              }
            }
            this.form.subjectId = this.form.subjectId.slice(index2,this.form.subjectId.length);
            addExpense(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = [this.currentDataId];
      this.$modal.confirm('是否确认删除？').then(function() {
        return delExpense(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
        this.open = false;
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      if (this.queryParams.queryType==1){
        this.download('/system/financial/expense/export1', {
          ...this.queryParams
        }, `expense_${new Date().getTime()}.xlsx`)
      }else if(this.queryParams.queryType==2){
        this.download('/system/financial/expense/export2', {
          ...this.queryParams
        }, `expense_${new Date().getTime()}.xlsx`)
      }else if(this.queryParams.queryType==4){
        this.download('/system/financial/expense/export4', {
          ...this.queryParams
        }, `expense_${new Date().getTime()}.xlsx`)
      }else if(this.queryParams.queryType==5){
        this.download('/system/financial/expense/export5', {
          ...this.queryParams
        }, `expense_${new Date().getTime()}.xlsx`)
      }else {
        this.download('/system/financial/expense/export3', {
          ...this.queryParams
        }, `expense_${new Date().getTime()}.xlsx`)
      }

    }
  }
};
</script>
