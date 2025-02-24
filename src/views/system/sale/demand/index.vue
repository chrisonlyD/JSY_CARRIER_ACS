<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="销售需求单NO" prop="saleDemandCode" label-width="110px">
        <el-input v-model="queryParams.saleDemandCode" placeholder="请输入物料需求单NO" clearable
          @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="制单时间">
        <el-date-picker v-model="dateRange" style="width: 240px" value-format="yyyy-MM-dd" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-plus" size="mini" @click="handleAdd"
          v-hasPermi="['sale:demand:add']">新增</el-button>
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-download" size="mini" @click="handleExport" disabled
          v-hasPermi="['sale:demand:export']">导出</el-button>
      </el-col> -->
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="demandList" @selection-change="handleSelectionChange">
      <!-- <el-table-column type="selection" width="55" align="center" /> -->
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="销售需求单NO" align="center" prop="saleDemandCode">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
            style="font-style:italic;text-decoration:underline;">{{ scope.row.saleDemandCode }}</a>
        </template>
      </el-table-column>
      <el-table-column label="客户NO " align="center" prop="customerCode" />
      <el-table-column label="客户名称 " align="center" prop="tbCustomer.customerName" />
      <el-table-column label="到货时间" align="center" prop="arriveTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.arriveTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="审批状态" align="center" prop="billStatus" fixed="right">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.sales_approval_status" :value="scope.row.billStatus" />
        </template>
      </el-table-column>
      <el-table-column label="描述" align="center" prop="billDesc" />
      <el-table-column label="制单人" align="center" prop="createBy" width="180" />
      <el-table-column label="制单时间" align="center" prop="createTime" width="180" fixed="right">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>

    </el-table>

    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
      @pagination="getList" />

    <!-- 添加或修改物料需求单对象对话框 -->
    <el-dialog center :title="title" :visible.sync="open" width="65%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button v-if="addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm" :loading ="disOrde">生成销售需求单</el-button>
          <el-button v-if="showFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitForm">保存修改</el-button>
          <el-button v-if="showFlag" type="primary" icon="el-icon-delete" size="mini"
            @click="handleDelete()">删除</el-button>
          <!-- <el-button type="primary" icon="el-icon-printer" size="mini" disabled>打印</el-button>
          <el-button type="primary" size="mini" icon="el-icon-download" disabled>数据导出</el-button> -->
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="销售需求单NO" prop="saleDemandCode" label-width="120px">
              <el-input v-model="form.saleDemandCode" disabled style="width:200px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="制单人 " prop="createBy" label-width="120px">
              <el-input v-model="form.createBy" disabled style="width:200px" />
            </el-form-item>
          </el-col>

        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="企业名称" prop="customerCode" label-width="120px">
              <el-select v-model="form.customerCode" clearable placeholder="请选择企业" filterable style="width:200px">
                <el-option v-for="(item) in customerList" :label="item" :key="item" :value="item"></el-option>
              </el-select>

            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="到货时间" prop="arriveTime" label-width="120px">
              <el-date-picker clearable v-model="form.arriveTime" type="date" value-format="yyyy-MM-dd"
                placeholder="请选择到货时间" style="width:200px">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="描述" prop="billDesc" label-width="120px">
              <el-input v-model="form.billDesc" type="text" placeholder="请输入内容" resize="none" style="width:200px"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="组件NO" prop="packingMaterialAssemblyCode" label-width="120px">
              <el-input v-model="form.packingMaterialAssemblyCode"   disabled style="width:200px" placeholder="该单未选择选组件创建"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-row style="margin-bottom: 10px;">
          <el-col :span="24">
            <el-button type="primary" icon="el-icon-circle-plus-outline" size="mini"
              @click="handleAddMaterial">添加物料</el-button>
            <el-button type="primary" icon="el-icon-remove-outline" size="mini" @click="handleDelete2()"
              :disabled="multiple2">删除物料</el-button>
              <el-button  type="primary" v-if="addFlagIsShow1" icon="el-icon-circle-plus-outline" size="mini" @click="AddGroupTemplate" :disabled="materialButten">添加组件</el-button>
          </el-col>
        </el-row>
        </el-row>
        <el-table border :data="form.saleList" v-loading="loadingDetail" height="300" @selection-change="handMaterial2">
          <el-table-column type="selection" label="序号" width="55" align="center" />
          <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" min-width="150px"
            :show-overflow-tooltip="true" />
          <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" min-width="250px"
            :show-overflow-tooltip="true" />
          <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" min-width="100px"
            :show-overflow-tooltip="true" />
          <el-table-column label="需求数量" align="center" key="demandNum" prop="demandNum" :show-overflow-tooltip="true"  min-width="80px">
            <template slot-scope="scope">
              <el-input v-model="scope.row.demandNum" maxlength="10" type="text" size="small" oninput="value=value.replace(/[^\d]/g,'')"
                placeholder="请输入" required />
            </template>
          </el-table-column>
          <el-table-column label="备注" align="center" key="demandDesc" prop="demandDesc" :show-overflow-tooltip="true"  min-width="80px">
            <template slot-scope="scope">
              <el-input v-model="scope.row.demandDesc" type="text" size="small" placeholder="请填写" required />
            </template>
          </el-table-column>
        </el-table>
      </el-form>
    </el-dialog>
    <!-- 新增页面添加物料按钮弹出框 -->
    <el-dialog center :title="titleMaterial" :visible.sync="openMaterial" width="60%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancelMaterial" @submit.native.prevent>

      <el-form :model="queryParamsMaterialCode" size="small" :inline="true" v-show="showSearch">
        <el-form-item>
          <el-button type="primary" @click="submitFormMaterial" size="mini" icon="el-icon-circle-check"
            :disabled="multiple1">确 定 </el-button>
        </el-form-item>
        <el-form-item label="物料名称:" prop="materialName">
          <el-input v-model="queryParamsMaterialCode.materialName" placeholder="物料NO/物料名称" clearable
            @keyup.enter.native="handleQueryMaterial" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryMaterial">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryMaterial">重置</el-button>
        </el-form-item>

      </el-form>
      <el-table border :data="materialList" v-loading="loadingTable" @selection-change="handMaterial" height="580" :row-key="getrowkeys"  ref="table">
        <el-table-column type="selection" label="序号" width="55" align="center"  :reserve-selection="true"/>
        <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" min-width="150px"
          :show-overflow-tooltip="true" />
        <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" min-width="250px"
          :show-overflow-tooltip="true" />
        <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" min-width="100px"
          :show-overflow-tooltip="true" />
        <el-table-column label="需求数量" align="center" key="demandNum" prop="demandNum" :show-overflow-tooltip="true" min-width="80px">
          <template slot-scope="scope">
            <el-input v-model="scope.row.demandNum"  maxlength="10" type="text" size="small" oninput="value=value.replace(/[^\d]/g,'')"
              placeholder="请输入" required />
          </template>
        </el-table-column>
        <el-table-column label="备注" align="center" key="demandDesc" prop="demandDesc" :show-overflow-tooltip="true" min-width="80px">
          <template slot-scope="scope">
            <el-input v-model="scope.row.demandDesc" type="text" size="small" placeholder="请填写" required />
          </template>
        </el-table-column>
      </el-table>
      <pagination v-show="totalMaterial > 0" :total="totalMaterial" :page.sync="queryParamsMaterialCode.pageNum"
        :limit.sync="queryParamsMaterialCode.pageSize" @pagination="getpage" />
    </el-dialog>
 <!-- 新增页面添加物料模板按钮弹出框 -->
  <!-- 新增页面添加物料模板按钮弹出框 -->
  <el-dialog center :title="titleGroupTemplate" :visible.sync="openGroupTemplate"  width="60%" append-to-body align="center" :close-on-click-modal ="false" @close="cancelGroupTemplate" @submit.native.prevent >
      <el-form :model="queryParamsGroupTemplate"  size="small" :inline="true" v-show="showSearch"  >
        <el-form-item>
         <el-button type="primary" size="mini" @click="submitFormGroupTemplate" icon="el-icon-circle-check">确 定 &nbsp;&nbsp;&nbsp;</el-button>
        </el-form-item>
        <el-form-item label="组件名称/NO" prop="templateTitle" >
          <el-input
            v-model="queryParamsGroupTemplate.templateTitle"
            placeholder="组件名称/NO"
            clearable
            @keyup.enter.native="handleQueryGroupTemplate"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryGroupTemplate">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryGroupTemplate">重置</el-button>
        </el-form-item>
      </el-form>
      <el-table border :data="groupTemplateList" v-loading="loadingTable4" @selection-change="handGroupTemPlate" height="580" :row-key="getrowkeys1"  ref="table1">
        <el-table-column type="selection" label="序号" width="55" align="center"  :reserve-selection="true"/>
        <el-table-column label="组件NO" align="center" key="templateCode" prop="templateCode" :show-overflow-tooltip="true" min-width="100"/>
        <el-table-column label="组件名称" align="center" key="templateTitle" prop="templateTitle" :show-overflow-tooltip="true" min-width="250"/>
        <el-table-column label="描述" align="center" key="templateDesc" prop="templateDesc" :show-overflow-tooltip="true" min-width="150"/>
        <el-table-column label="申请套数" align="center" key="ploidy" prop="ploidy"  :show-overflow-tooltip="true" min-width="100">
          <template slot-scope="scope">
            <el-input   v-model="scope.row.ploidy" type="text" size="small"  oninput="value=value.replace(/[^\d]/g,'')" placeholder="请输入整数" required maxLength = '10' />
          </template>
        </el-table-column>
      </el-table>
      <pagination
        v-show="totalGroupTemplate>0"
        :total="totalGroupTemplate"
        :page.sync="queryParamsGroupTemplate.pageNum"
        :limit.sync="queryParamsGroupTemplate.pageSize"
        @pagination="handleQueryGroupTemplate"
      />
    </el-dialog>

  </div>
</template>

<script>
import { listDemand, getDemand, delDemand, addDemand, updateDemand, getDemandCodeAndName, getCustomerCodeSelect, SelectionChangeMaterial } from "@/api/system/sale/demand";
import { selectAllByTemplateCode,selectMaterialTemplate} from "@/api/system/groupTemplate"
export default {
  name: "Demand",
  dicts: ['sys_normal_disable', 'sales_approval_status'],
  data() {
    return {
      pagelist:[],
      billStatus: null,
      currentDataId: null,
      addFlag: false,
      showFlag: false,
      addFlagIsShow1: true,
      loadingTable4: true,
      dateRange: [],
      disOrde: false,
      // 遮罩层
      loading: true,
      //新增页面添加物料弹出框遮罩层
      loadingTable: true,
      loadingDetail: true,
      materialList: [],
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 非多个禁用
      multiple1: true,
      // 非多个禁用
      multiple2: true,
      // 显示搜索条件
      showSearch: true,
      //添加物料成功之后禁用
      materialButten: false,
      //新增页面添加物料模板
      totalGroupTemplate: 0,
      // 采购申请单表格
      groupTemplateList: [],
      //是否显示新增页面物料模板弹出层
      openGroupTemplate: false,
      //新增页面物料模板弹出层标题
      titleGroupTemplate: "",
      // 总条数
      total: 0,
      //新增页面添加物料弹出库总条数
      totalMaterial: 0,
      // 物料需求单对象表格数据
      demandList: [],
      // 是否显示新增页面添加物料弹出层
      openMaterial: false,
      // 新增页面添加物料弹出层标题
      titleMaterial: "",
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询企业NO下拉框
      customerList: [],
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        saleDemandCode: null,
        customerCode: null,
        arriveTime: null,
        billStatus: null,
        billDesc: null,
        status: null,
        companyId: null,
        createTime: null,
        updateTime: null,
      },
      //新增页面添加物料模板弹出参数
      queryParamsGroupTemplate:{
        pageNum: 1,
        pageSize: 10,
        templateTitle: null,

      },
      //新增页面添加物料弹出库参数
      queryParamsMaterialCode: {
        pageNum: 1,
        pageSize: 10,
        customerCode: null,
        customerName: null,
        materialCode: null,
        materialName: null,
        customerType: null,
      },
      // 表单参数
      form: {
        multipleSelection: [],
      },
      // 表单校验
      rules: {
        customerCode: [
          { required: true, message: "企业不能为空", trigger: "blur" }
        ],
        arriveTime: [
          { required: true, message: "时间不能为空", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    getrowkeys(row) {
        return row.id
    },
    getrowkeys1(row) {
      return row.id
    },
    /** 查询物料需求单对象列表 */
    getList() {
      this.loading = true;
      listDemand(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.demandList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.materialButten = false;
      this.reset();
    },
    cancelMaterial() {
      this.openMaterial = false;
      this.queryParamsMaterialCode.materialName = "";
      this.queryParamsMaterialCode.pageNum = 1;

    },
    cancelGroupTemplate() {
      this.openGroupTemplate = false;
      this.queryParamsGroupTemplate.templateTitle =  "";
      this.$nextTick(()=>{
        this.$refs.table1.clearSelection(); //清除之前的选中状态
      })
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        saleDemandCode: null,
        customerCode: null,
        arriveTime: null,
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
        companyId: null,
        multipleSelection: [],
        multipleSelection2: [],
        multipleSelection3:[],
        saleList: [],
        packingMaterialAssemblyCode:null,
        //物料模板添加选中的数据
        templateList: [],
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
      this.dateRange = [];
      this.resetForm("queryForm");
      this.handleQuery();
    },
        //resetQueryGroupTemplate 重置新增表格按钮操作
        resetQueryGroupTemplate(){
      this.queryParamsGroupTemplate.templateTitle = "";
      this.handleQueryGroupTemplate();
      this.$nextTick(()=>{
        this.$refs.table1.clearSelection(); //清除之前的选中状态
      })
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.addFlag = true;
      this.showFlag = false;
      this.addFlagIsShow1 = true;
      this.reset();
      this.open = true;
      this.title = "添加销售需求单";
      //新增页面物料需求单NO和制单人回显
      this.form.saleDemandCode = '自动生成';
      // getDemandCodeAndName().then(response => {
      //   this.form.saleDemandCode = response.data.saleDemandCode;
      //   this.form.createBy = response.data.createBy;
      // });

      this.getCustomerList();
      this.loadingDetail = true;
      this.loadingDetail = false;
    },
    //新增页面添加物料模板多选框
    handGroupTemPlate(val){
      this.form.multipleSelection3 = val;
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.addFlag = false;
      this.showFlag = true;
      this.addFlagIsShow1 = true;
      this.reset();
      this.open = true;
      this.title = "修改销售需求单";
      const id = row.id || this.ids
      this.currentDataId = id;
      this.billStatus = row.billStatus;
      getDemand(id).then(response => {
        this.form = response.data;
        this.form.customerCode = "(" + response.data.customerCode + ")" + response.data.tbCustomer.customerName;
        this.loadingDetail = true;
        this.form.saleList = response.data.tbSaleDemandDetails;
        this.loadingDetail = false;
      });
      this.getCustomerList();
    },

    //新增页面添加物料操作按钮
    handleAddMaterial() {
      this.openMaterial = true;
      this.titleMaterial = "添加物料";
      this.handleSelectionChangeMaterial();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    //新增页面添加物料模板操作按钮
    AddGroupTemplate() {
      this.disabled = false
      this.openGroupTemplate = true;
      this.titleGroupTemplate = "添加组件";
      this.handleQueryGroupTemplate();
    },

    /** 查询企业No下拉拉列表*/
    getCustomerList() {
      this.form.customerId = null;
      this.form.customerCode = null;
      getCustomerCodeSelect(this.form).then(response => {
        this.customerList = [];
        for (let i = 0; i < response.data.length; i++) {
          if(response.data[i].customerType!="gys"){
            this.customerList.push("(" + response.data[i].customerCode + ")" + response.data[i].customerName);
          }

        }
      });
    },

        /** 记录分页之前的数据 */
    getpage(){
      if(this.pagelist.length===0){
        this.pagelist=this.materialList
      }else {
        this.materialList.forEach(item=>{
          let num = 0
            this.pagelist.some(val =>{
            num++
              if(val.id===item.id){
                  val=item
              }else if(num===this.pagelist.length){
                this.pagelist.push(Object.assign({},item))
              }
            })
          })
      }
        var ids = [];
      for (var i = 0; i < this.form.saleList.length; i++) {
        ids.push(this.form.saleList[i].id)
      }
      this.queryParamsMaterialCode.ids = ids + '';
      this.loadingTable = true;
      SelectionChangeMaterial(this.queryParamsMaterialCode).then(response => {
        this.materialList = response.rows;
        this.totalMaterial = response.total;
        // var newArr = response.rows.filter((v) => this.form.saleList.every((val) => val.materialCode!= v.materialCode));
        // this.materialList = newArr
        this.loadingTable = false;
         for(let c =0 ;c<this.materialList.length;c++){
            for(let d =0 ;d<this.pagelist.length;d++){
               if(this.materialList[c].id===this.pagelist[d].id){
                  this.materialList[c]=this.pagelist[d]
               }
            }
         }
       });
    },
    // 查询新增页面添加物料按钮表格中的数据
    handleSelectionChangeMaterial() {
      this.pagelist=[];
      var ids = [];
      for (var i = 0; i < this.form.saleList.length; i++) {
        ids.push(this.form.saleList[i].id)
      }
      this.queryParamsMaterialCode.ids = ids + '';
      this.loadingTable = true;
      SelectionChangeMaterial(this.queryParamsMaterialCode).then(response => {
        this.materialList = response.rows;
        this.totalMaterial = response.total;
        // var newArr = response.rows.filter((v) => this.form.saleList.every((val) => val.materialCode!= v.materialCode));
        // this.materialList = newArr
        this.loadingTable = false;

      });
    },
    //查询新增页面添加物料按钮表格搜索
    handleQueryMaterial() {
      this.queryParamsMaterialCode.pageNum = 1;
      this.handleSelectionChangeMaterial();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    /** 重置新增页面添加物料按钮表格 */
    resetQueryMaterial() {
      this.queryParamsMaterialCode.materialName = "";
      this.handleQueryMaterial();
    },

    /** 验证添加物料按钮表格数据完整性 */
    validateTableData() {
      for (var i = 0; i < this.form.multipleSelection.length; i++) {
        if (this.form.multipleSelection[i].demandNum == null || this.form.multipleSelection[i].demandNum == '') {
          this.$modal.msgError("请填写需求数量,操作失败");
          return false;

        }
      }
      return true;
    },
    //新增页面添加物料按钮表格数据多选框状态改变
    handMaterial(selection) {
      this.form.multipleSelection = selection;
      this.multiple1 = !selection.length
    },
    //新增页面表格数据多选框内容
    handMaterial2(selection) {
      this.form.multipleSelection2 = selection;
      this.multiple2 = !selection.length
    },
    /** 新增页面添加物料按钮表格确定按钮 */
    submitFormMaterial() {
      if (!this.validateTableData()) {
        return;
      };
      for (var i = 0; i < this.form.multipleSelection.length; i++) {
        this.form.saleList.push(this.form.multipleSelection[i]);

      }
      // this.$modal.msgSuccess("添加物料成功");
      this.queryParamsMaterialCode.materialName = "";
      this.queryParamsMaterialCode.pageNum = 1;
      this.form.multipleSelection = [];
      this.openMaterial = false;

    },
    //查询新增页面添加物料模板按钮表格中的数据
    handleQueryGroupTemplate(){
      this.loadingTable4 = true;
      selectAllByTemplateCode(this.queryParamsGroupTemplate).then(response =>{
        this.groupTemplateList = response.rows;
        this.totalGroupTemplate = response.total;
        this.loadingTable4 = false;
      });
    },



    /** 提交按钮 */
    submitForm() {
      this.disOrde = true;
      if(!this.validateTableData111()){
        this.disOrde = false;
        return;
      }
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            if (this.billStatus == 2) {
              this.$modal.msgError("操作失败,该需求单已创建订单");
              return;
            }
            if (!this.validateTableData2()) {
              this.disOrde = false;
              return;
            }
            updateDemand(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.disOrde = false;
              this.open = false;
              this.queryParamsMaterialCode.materialName = "";
              this.getList();
            }).catch(msgError =>{
              this.disOrde = false;
            });

          } else {
            if (!this.validateTableData2()) {
              this.disOrde = false;
              return;
            };
            addDemand(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.disOrde = false;
              this.open = false;
              this.queryParamsMaterialCode.materialName = "";
              this.getList();
            }).catch(msgError =>{
              this.disOrde = false;
            });
          }

        }
      });
    },

    validateTableData111() {
      if(!this.form.customerCode) {
        this.$modal.msgError("请选择企业");
        return false;
      }else if(!this.form.arriveTime) {
        this.$modal.msgError("请选择到货时间");
        return false;
      }
      return true;
    },
    //验证新增页面弹出库表格数据完整性
    validateTableData2() {
      if (this.form.saleList.length == 0) {
        this.$modal.msgError("不能没有物料数据");
        return false;
      } else {
        for (var i = 0; i < this.form.saleList.length; i++) {
          if (this.form.saleList[i].demandNum == null || this.form.saleList[i].demandNum == '') {
            this.$modal.msgError("请填写需求数量,操作失败");
            return false;
          }
        }
      }
      let index = null;
      for (var i = 0; i < this.form.customerCode.length; i++) {
        if (this.form.customerCode[i] == ')') {
          index = i;
        }
      }
      this.form.customerCode = this.form.customerCode.slice(1, index);

      return true;
    },

    validateTableDataTow(){
      if(this.form.multipleSelection3 == 0){
        this.$modal.msgError("请选择物料模板数据,操作失败");
        return false;
      }
      else{
        for(var i=0; i<this.form.multipleSelection3.length;  i++){
          if(typeof(this.form.multipleSelection3[i].ploidy) == 'undefined'){
            this.$modal.msgError("请填写需求数量,操作失败");
            return false;
          }
        }
      }
      return true;
    },

    validateTableDatafo(){
      if(this.form.multipleSelection3.length > 1){
        this.$modal.msgError("只能选择一个物料模板,请重新选择");
        return false;
      }
      return true;
    },

    /** 新增页面表格删除按钮操作 */
    handleDelete2() {
      this.loadingDetail = true;
      var newArr = this.form.saleList.filter((v) => this.form.multipleSelection2.every((val) => val.materialCode != v.materialCode));
      this.$modal.msgSuccess("删除成功");
      this.form.saleList = newArr;
      this.loadingDetail = false;
      this.materialButten = false;
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      if (this.billStatus == 0) {
        const ids = [this.currentDataId];
        this.$modal.confirm('是否确认删除').then(function () {
          return delDemand(ids);
        }).then(() => {
          this.getList();
          this.$modal.msgSuccess("删除成功");
          this.cancel();
        }).catch(() => { });
      } else {
        this.$modal.msgError("操作失败,该需求单已创建订单");
      }

    },

    /** 导出按钮操作 */
    handleExport() {
      this.download('sale/demand/export', {
        ...this.queryParams
      }, `demand_${new Date().getTime()}.xlsx`)

    },



/**新增页面添加物料模板按钮表格确定按钮 */
submitFormGroupTemplate(){
            if(!this.validateTableDataTow()){
        return;
      }
      if(!this.validateTableDatafo()){
        return;
      }
      else{
        selectMaterialTemplate(this.form).then(response => {
          this.form.saleList = response.data
          for(let k = 0;k<response.data.length;k++){
        this.$set(this.form.saleList[k], 'demandNum',  response.data[k].materialNum)
          }
          this.$set(this.form, 'packingMaterialAssemblyCode', this.form.multipleSelection3[0].templateCode )
          this.openGroupTemplate = false;
          this.materialButten =  true;
      });
      this.$modal.msgSuccess("添加物料成功");
    }

    }
  }

};
</script>
