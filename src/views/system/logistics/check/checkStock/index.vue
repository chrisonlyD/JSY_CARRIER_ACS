<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="盘点NO" prop="checkCode">
        <el-input
          v-model="queryParams.checkCode"
          placeholder="请输入盘点NO"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="盘点标题" prop="checkTitle">
        <el-input
          v-model="queryParams.checkTitle"
          placeholder="请输入盘点标题"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <!-- <el-form-item label="盘点人" prop="checkUser">
        <el-input
          v-model="queryParams.checkUser"
          placeholder="请输入盘点人"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item> -->
      <el-form-item label="要求时间" prop="checkTime">
        <el-date-picker clearable
          v-model="queryParams.checkTime"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="请选择要求时间">
        </el-date-picker>
      </el-form-item>
      <el-form-item label="创建时间">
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
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- <el-row :gutter="10" class="mb8"> -->
<!--      <el-col :span="1.5">-->
<!--        <el-button-->
<!--          type="primary"-->
<!--          plain-->
<!--          icon="el-icon-plus"-->
<!--          size="mini"-->
<!--          @click="handleAdd"-->
<!--          v-hasPermi="['check:plan:add']"-->
<!--        >新增</el-button>-->
<!--      </el-col>-->

      <!-- <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row> -->

    <el-table v-loading="loading" :data="planList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="盘点计划单" align="center" prop="checkCode" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.checkCode }}</a>
        </template>
      </el-table-column>
      <el-table-column label="盘点标题" align="center" prop="checkTitle" />
      <el-table-column label="盘点区域" align="center" prop="warehouseName" />
      <el-table-column label="要求时间" align="center" prop="checkTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.checkTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="盘点人" align="center" prop="checkUser" />
      <el-table-column label="监盘人" align="center" prop="auditUser1" />
      <el-table-column label="盘点状态" align="center" prop="billStatus" />
      <el-table-column label="创建人" align="center" prop="createBy" />
      <el-table-column label="创建时间" align="center" prop="createTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!---------------------------------------------------------- 添加或修改盘点计划对话框 ------------------------------------------------------------------------>
    <el-dialog center :title="title" :visible.sync="open"  width="60%" append-to-body align="center" :close-on-click-modal ="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button v-if="updateFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitForm">暂存盘点</el-button>
<!--          <el-button v-if="deleteFlag" type="primary" icon="el-icon-delete" size="mini"  @click="handleDelete()" >删除</el-button>-->
          <el-button v-if="updateEndFlag" type="primary" icon="el-icon-edit" size="mini" @click="updateEndStatus">结束本计划</el-button>
          <el-button  type="primary" icon="el-icon-printer" size="mini" key="1" disabled>打印</el-button>
          <el-button  type="primary" icon="el-icon-download" size="mini" key="2" disabled>数据导出</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="盘点标题" prop="checkTitle" label-width="120px">
              <el-input v-model="form.checkTitle" placeholder="请输入盘点标题" style="width: 220px"  disabled/>
            </el-form-item>

          </el-col>
          <el-col :span="12">
            <el-form-item label="盘点NO" prop="checkCode" label-width="120px">
              <el-input v-model="form.checkCode" placeholder="盘点NO" style="width: 220px" disabled/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="盘点人" prop="checkUser" label-width="120px">
              <el-select v-model="form.checkUser"  placeholder="请选择盘点人" style="width: 220px"  >
                <el-option
                  v-for="item in inspectUseridList"
                  :label="item.nickName"
                  :key="item.id"
                  :value="item.userName"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="监盘人" prop="auditUser1" label-width="120px">
              <el-select v-model="form.auditUser1"  placeholder="请选择监盘人" style="width: 220px"  >
                <el-option
                  v-for="item in inspectUseridList"
                  :label="item.nickName"
                  :key="item.id"
                  :value="item.userName"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="盘点区域" prop="checkArea" label-width="120px">
<!--              <el-input v-model="form.checkArea" placeholder="请输入默认库位" style="width: 220px" />-->
              <treeselect v-model="form.checkArea" :options="warehouseOptions" :normalizer="normalizer" placeholder="请输入默认库位" disabled style="width: 220px"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="要求时间" prop="checkTime" label-width="120px">
              <el-date-picker clearable
                              style="width: 220px"
                              v-model="form.checkTime"
                              type="date"
                              value-format="yyyy-MM-dd"
                              disabled
                              placeholder="请选择到达时间">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="备注描述" prop="billDesc" label-width="120px" >
              <el-input v-model="form.billDesc" type="textarea" placeholder="请输入内容" style="width: 220px"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form :model="queryParamsMaterialCode" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
            <el-form-item label="物料NO/名称" prop="materialName" >
              <el-input
                v-model="queryParamsMaterialCode.materialCode"
                placeholder="请输入物料NO或名称"
                clearable
                @keyup.enter.native="handleQueryMaterial"
                style="width: 200px"
              />
            </el-form-item>
              <el-form-item>
                <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryMaterial">查询</el-button>
                <el-button icon="el-icon-refresh" size="mini" @click="resetQueryMaterial">重置</el-button>
              </el-form-item>
            </el-form>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-row>
<!--              <el-col :span="24">-->
<!--                <el-button  type="primary"  icon="el-icon-circle-plus-outline" size="mini" @click="handleAddMaterial" >添加物料</el-button>-->
<!--                <el-button  type="primary"  icon="el-icon-remove-outline" size="mini" @click="handleDelete2" :disabled="multiple2">删除物料</el-button>-->
<!--                <el-divider style="margin: 0px;"></el-divider>-->
<!--              </el-col>-->
              <el-col :span="24">

              </el-col>
            </el-row>
            <el-table border :data="form.saleList" v-loading="loadingTable" :key="tableKey" @selection-change="handMaterial2"  height="300">
              <el-table-column type="selection" width="50" align="center" />
              <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" :show-overflow-tooltip="true"  min-width="70px"/>
              <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="60px"/>
              <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" :show-overflow-tooltip="true" min-width="60px"/>
<!--                            <el-table-column label="单位" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true" min-width="60px"/>-->
              <el-table-column label="库存数量" align="center" key="srcNum" prop="srcNum" :show-overflow-tooltip="true" min-width="60px"/>
              <el-table-column label="已盘数量" align="center" key="checkNum" prop="checkNum" :show-overflow-tooltip="true" min-width="60px"/>
              <el-table-column label="本次盘点数量" align="center" key="nowCheckNum" prop="nowCheckNum" :show-overflow-tooltip="true" min-width="60px">
                <template slot-scope="scope">
                  <el-input   v-model="scope.row.nowCheckNum" type="text" size="small"
                              oninput="value=value.replace(/[^\d^\.]+/g, '').replace(/^0+(\d)/, '$1').replace(/^\./, '0.').match(/^\d*(\.?\d{0,2})/g)[0] || ''" placeholder="请输入本次盘点数量" required  />
                </template>
              </el-table-column>
            </el-table>
            <pagination
              v-show="totalMaterial>0"
              :total="totalMaterial"
              :page.sync="queryParamsMaterialCode.pageNum"
              :limit.sync="queryParamsMaterialCode.pageSize"
              @pagination="handleSelectionChangeMaterial"
            />
          </el-col>
        </el-row>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import {
  listPlan,
  getPlan,
  delPlan,
  addPlan,
  updatePlanStatus,
  updatePlan,
  updatePlan2,
  getCheckPlanCodeAndCreate,
  getStockMaterial,
  getCheckResult,
  getCheckStockMaterial,
} from '@/api/system/logistics/check/plan'
import { listUser } from '@/api/system/user'
import { SelectionChangeMaterial } from '@/api/system/purchase/apply'
import { handleTreeListWarehouse } from '@/api/system/warehouse'
import { getOrderDetailList } from '@/api/system/logistics/warehousing/arrival'

export default {
  name: "CheckStock",
  components: { Treeselect },
  data() {
    return {
      openMaterial:false,
      currentDataId:null,
      addFlag:false,
      updateFlag: false,
      updateEndFlag:true,
      deleteFlag:false,
      loadingTable:false,
      loadingTable3:true,
      multipleSelection:[],
      multipleSelection2:[],
      // 日期范围
      dateRange: [],
      // 新增页面添加物料弹出层标题
      titleMaterial: "",
      //新增页面添加物料弹出库总条数
      totalMaterial:0,
      // 库存地点数组
      warehouseOptions: [],
      // 选择物料界面所有的物料数据
      materialList: [],
      // 非多个禁用
      multiple2: true,
      //表格刷新key
      tableKey: 0,
      //公司人员数组
      inspectUseridList: [],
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
      // 盘点计划表格数据
      planList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        checkTitle:null,
        checkCode: null,
        checkTime: null,
        checkUser: null,
        // 开始与结束日期的值
        dateRange: [],
      },
      //新增页面添加物料弹出库参数
      queryParamsMaterialCode:{
        pageNum: 1,
        pageSize: 10,
        id:null,
        checkCode:null,
        materialCode:null,
        materialNmae:null,
        stockLocation: null,
        //开始与结束日期的值
        // dateRange: [],
      },
      // 表单参数
      form: {
        // 新增弹框下面表格的数据
        saleList: [],
      },
      // 表单校验
      rules: {
        checkTitle: [
          { required: true, message: "请输入盘点标题", trigger: "blur" }
        ],
        checkUser: [
          { required: true, message: "请选择盘点人", trigger: "blur" }
        ],
        auditUser1 : [
          { required: true, message: "请选择监盘人", trigger: "blur" }
        ],
        checkArea : [
          { required: true, message: "请选择盘点区域", trigger: "blur" }
        ],
        checkTime: [
          { required: true, message: "请选择要求时间", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();
    this.getTreeselect();
    // this.listUser();
  },
  watch: {
    // 监听checkArea
    'form.checkArea': 'currDeptChange'
  },
  methods: {
    // 查询新增页面添加物料按钮表格中的数据
    handleSelectionChangeMaterial() {

      this.queryParamsMaterialCode.checkCode = this.form.checkCode;
      getCheckStockMaterial(this.queryParamsMaterialCode).then(response => {

        this.form.saleList = response.rows;
        // let newArr = this.materialList  .filter((x) => !this.form.saleList.some((item) => x.materialCode === item.materialCode));
        // this.materialList = newArr;

        this.totalMaterial = response.total;
        this.$forceUpdate();
        this.loadingTable3 = false;
      });
    },
    /** 重置新增表格按钮操作 */
    resetQueryMaterial() {
      this.resetForm("queryForm");
      this.queryParamsMaterialCode.materialCode= "";
      this.handleSelectionChangeMaterial();
    },
    handleQueryMaterial() {
      this.queryParamsMaterialCode.pageNum = 1;
      this.handleSelectionChangeMaterial();
    },

    currDeptChange(val) {
      console.log('currDeptChange', val)
      if (val) {
        this.queryStaff()
      }
    },
    queryStaff() {
      this.form.saleList = [];
      this.$forceUpdate();
    },
    /** 查询菜单下拉树结构 */
    getTreeselect() {
      handleTreeListWarehouse().then(response => {
        this.warehouseList1=response.data;
        this.warehouseOptions = [];
        let warehouse = { id: 0, parentId: null, warehouseName: '全部仓库', children: [] };
        let whTree = this.handleTree(response.data, "id");
        warehouse.children = whTree;
        this.warehouseOptions.push(warehouse);
      });
    },
    /** 转换仓库数据结构 */
    normalizer(node) {
      if (node.children && !node.children.length) {
        delete node.children;
      }
      return {
        id: node.id,
        label: node.warehouseName,
        children: node.children
      };
    },
    //新增页面表格数据多选框内容
    handMaterial2(val) {
      this.multipleSelection2 = val;
      this.multiple2 = !val.length
    },
    /** 新增页面表格删除按钮操作 */
    handleDelete2() {
      var newArr = this.form.saleList.filter((v) => this.multipleSelection2.every((val) => val.materialCode!= v.materialCode));
      // this.form.saleList = newArr;
      this.$modal.msgSuccess("删除成功");
      this.form.saleList = newArr;
      this.$forceUpdate();
      this.loadingTable = false;
    },
    //校验新增表格中是否为空
    validateTableDataIsNull(){
      if(this.form.checkArea==null){
        this.$modal.msgError("操作失败！请先选择盘点区域后再添加物料！");
        return false;
      }
      return true;
    },
    /** 查询盘点计划列表 */
    getList() {
      this.loading = true;
      listPlan(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.planList = response.rows;
        if (this.planList !=null){
          for (let i = 0; i <this.planList.length ; i++) {
            if (this.planList[i].warehouseName == null){
              this.planList[i].warehouseName = '全部仓库';
            }
          }

        }
        this.total = response.total;
        this.loading = false;
      });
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
        checkCode: null,
        checkType: null,
        checkTitle: null,
        checkArea: null,
        checkTime: null,
        checkUser: null,
        auditUser1: null,
        auditUser2: null,
        billStatus: "0",
        billDesc: null,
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
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      this.loadingTable=true;
      this.updateEndFlag=true;
      this.updateFlag=true;
      this.deleteFlag=true;
      let code = row.checkCode;
      const id = row.id || this.ids
      this.currentDataId = id;
      getPlan(id).then(response => {
        this.form = response.data;
        if (this.form.billStatus=="盘点完成"){
          this.updateEndFlag=false;
          this.updateFlag=false;
        }
        this.open = true;
        this.title = "库存盘点";
        getCheckResult(code).then(response => {
          this.form.saleList = response.data;
          this.form.saleList = this.form.saleList.map(item=>({
            id:item.id,
            materialCode:item.materialCode,
            materialName:item.materialName,
            materialSpecification:item.materialSpecification,
            srcNum:item.srcNum,
            checkNum:item.checkNum,
          }))
          this.loadingTable = false;
          this.tableKey = Math.random();
        });
      });
      listUser().then(response => {
        this.inspectUseridList = response.rows;
        this.inspectUseridList.splice(0, 1);
      });
    },
    //修改结束状态按钮
    updateEndStatus(){
      this.$refs["form"].validate(valid => {
        if (valid) {
          if(this.form.id != null){
            var id = this.form.id;
          }
            updatePlan2(this.form).then(response => {
              updatePlanStatus(id).then(response => {
                this.$modal.msgSuccess("操作成功！");
                this.open = false;
                this.getList();
              });
            });
        }
      });
    },
    /** 提交按钮 */
    submitForm() {
      if(!this.validateTableDataTop()){
        return;
      }
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updatePlan2(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.open = false;
              this.getList();
            });
          } else {
            this.form.checkArea = this.form.checkArea+'';
            addPlan(this.form).then(response => {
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
        return delPlan(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
        this.cancel();
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('ccgoy/plan/export', {
        ...this.queryParams
      }, `plan_${new Date().getTime()}.xlsx`)
    },
    validateTableDataTop(){
      if(this.form.saleList==null){
        this.$modal.msgError("操作失败！请先添加物料");
        return false;
      }
      else {
        // for(let i=0;i<this.form.saleList.length;i++){
        //   if(typeof(this.form.saleList[i].nowCheckNum) == 'undefined'){
        //     this.$modal.msgError("操作失败!请填写本次盘点数量");
        //     return false;
        //   }
        // }
    return true;
  }
},
  }
};
</script>
